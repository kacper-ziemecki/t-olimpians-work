// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazdy celuje w jedna osobe, wiec skladowa to cykl z doczepionymi drzewami. Osoby, do ktorych nikt
//    nie celuje, zawsze przezyja.
// 2. Najwiecej ofiar: gina wszyscy poza tymi bez celujacych. Wyjatek: sam cykl dlugosci >=2, gdzie ktos
//    musi strzelic pierwszy i jedna osoba przezywa.
// 3. Najmniej ofiar: kto na pewno zyje, zabija swoj cel jak najszybciej; cel nie strzela, wiec jego cel
//    traci jednego celujacego, a gdy straci wszystkich - na pewno przezyje.
// 4. Zostaja cykle, ktorych nikt nie ruszyl: w cyklu dlugosci d gina co najmniej ceil(d/2) osoby.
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

int n,s[1000005],in[1000005],deg[1000005];
bool done[1000005];

void solve(){
    cin >> n;
    for(int i=1;i<=n;i++) cin >> s[i], in[s[i]]++;
    vector<int> q;                         // osoby, ktore na pewno przezyja
    for(int i=1;i<=n;i++){ deg[i]=in[i]; if(!in[i]) q.pb(i), done[i]=1; }
    int mx=n-q.size(), mn=0;
    for(size_t h=0;h<q.size();h++){
        int t=s[q[h]];
        if(done[t]) continue;
        done[t]=1; mn++;                   // t ginie
        int u=s[t];
        if(!--deg[u] && !done[u]) done[u]=1, q.pb(u);
    }
    for(int i=1;i<=n;i++) if(!done[i]){
        int len=0;
        bool pure=1;                       // czy do cyklu nic nie jest doczepione
        for(int v=i;!done[v];v=s[v]) done[v]=1, len++, pure&=(in[v]==1);
        mn+=(len+1)/2;
        mx-=(pure && len>1);
    }
    cout << mn << ' ' << mx << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
