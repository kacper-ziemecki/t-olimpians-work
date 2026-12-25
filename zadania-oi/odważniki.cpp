// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Masy dziela sie nawzajem, wiec roznych mas jest najwyzej 30. Oplaca sie brac najlzejsze odwazniki.
// 2. Kazdy kontener rozkladamy zachlannie od najwiekszej masy: ile kawalkow masy v[k], z reszty ile v[k-1]
//    itd. Dowolne upakowanie da sie tak ulozyc, wiec mozna wrzucic kawalki wszystkich kontenerow razem.
// 3. Dla kolejnych odwaznikow (rosnaco) bierzemy kawalek rownej masy, a jak go brak, to rozbijamy
//    najmniejszy wiekszy kawalek na mniejsze. Jesli nie ma zadnego, konczymy.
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

void solve(){
    int n,m;
    cin >> n >> m;
    vector<int> c(n),a(m);
    for(int &x:c) cin >> x;
    for(int &x:a) cin >> x;
    sort(a.begin(),a.end());
    vector<int> v=a;
    v.erase(unique(v.begin(),v.end()),v.end());
    int k=v.size();
    vector<long long> cnt(k);              // ile jest wolnych kawalkow masy v[i]
    for(int x:c) for(int i=k-1;i>=0;i--) cnt[i]+=x/v[i], x%=v[i];
    int res=0,l=0;
    for(int x:a){
        while(v[l]!=x) l++;
        int h=l;
        while(h<k && !cnt[h]) h++;
        if(h==k) break;
        for(;h>l;h--) cnt[h]--, cnt[h-1]+=v[h]/v[h-1];
        cnt[l]--;
        res++;
    }
    cout << res << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
