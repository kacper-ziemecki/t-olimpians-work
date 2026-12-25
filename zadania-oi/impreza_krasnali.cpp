// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Krasnal i mowi o miejscu i-1 lub i+1, wiec krasnale o parzystych i nieparzystych numerach sa niezalezni.
// 2. Ta sama czapka moze byc wymieniona najwyzej dwa razy i to tylko przez krasnali i, i+2 (wtedy stoi na i+1).
// 3. W lancuchu i, i+2, i+4, ... wystarczy pamietac, czy ostatni krasnal wskazal w lewo czy w prawo:
//    rozne czapki nie moga trafic w to samo miejsce, a rowne musza.
// 4. Czapki niewymienione przez nikogo ustawiamy dowolnie: mnozymy przez silnie ich liczby.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef long long ll;

const ll MOD=1e9+7;

void solve(){
    int n;
    cin >> n;
    vector<int> h(n+1),last(n+1),cnt(n+1);
    int diff=0;
    bool ok=true;
    for(int i=1;i<=n;i++){
        cin >> h[i];
        int v=h[i];
        if(!cnt[v]) diff++;
        else if(cnt[v]>1 || last[v]!=i-2) ok=false;
        cnt[v]++;
        last[v]=i;
    }
    if(!ok){
        cout << 0 << '\n';
        return;
    }
    ll res=1;
    for(int s=1;s<=2;s++){
        ll l=s>1,r=s<n;                      // liczba sposobow: ostatni wskazal w lewo / w prawo
        for(int i=s+2;i<=n;i+=2){
            ll nl,nr;
            if(h[i]==h[i-2]) nl=r,nr=0;      // obaj mowia o miejscu i-1
            else{
                nl=l;                        // miejsce i-1 musi byc wolne
                nr=i<n ? (l+r)%MOD : 0;
            }
            l=nl;
            r=nr;
        }
        res=res*((l+r)%MOD)%MOD;
    }
    for(int i=1;i<=n-diff;i++) res=res*i%MOD;
    cout << res << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
