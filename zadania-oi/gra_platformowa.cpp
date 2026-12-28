// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Liczymy od prawej: d[i] = najmniejsza liczba skokow z platformy i w biezacej kolumnie do konca.
// 2. Wynik zmieniaja tylko dziury, wiec przegladamy je malejaco po kolumnie.
// 3. Dziura na platformie i w kolumnie x pozwala z (i+1, x) wskoczyc na platforme i: d[i+1] = min(d[i+1], d[i] + 1).
// 4. Gracz tuz przed dziura spada za darmo na i+1 albo skacze za 1. Po kroku 3 spadanie nie jest gorsze, wiec d[i] = d[i+1];
//    na najnizszej platformie zostaje tylko skok: d[n] += 1.
// 5. Dziury w jednej kolumnie nie sasiaduja, wiec ich kolejnosc nie ma znaczenia.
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

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

void solve(){
    int n=rd();
    rd();
    int z=rd();
    vector<ll> h;                            // (kolumna, platforma) w jednej liczbie
    for(int i=1;i<=n;i++){
        int k=rd();
        while(k--) h.pb((ll)rd()<<17|i);
    }
    sort(h.rbegin(),h.rend());
    vector<int> d(n+1);
    for(ll x:h){
        int i=x&((1<<17)-1);
        if(i<n){
            d[i+1]=min(d[i+1],d[i]+1);
            d[i]=d[i+1];
        }else d[i]++;
    }
    while(z--) cout << d[rd()] << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
