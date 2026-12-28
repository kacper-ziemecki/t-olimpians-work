// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wybierzmy tablice i, ktora na pewno nalezy do wyniku. Druga tablica k pasuje do niej tylko, gdy roznice
//    d[k][j]-d[i][j] przyjmuja najwyzej dwie kolejne wartosci (zaleznie od czesci ulamkowej polozenia miasta j).
// 2. Kazda tablica wyznacza wiec zbior miast z wieksza roznica. Zbiory te zaleza od progu na czesci ulamkowej, dlatego
//    tablice sa niesprzeczne dokladnie wtedy, gdy ich zbiory tworza lancuch zawierania.
// 3. Najdluzszy lancuch: sortujemy po licznosci zbioru i liczymy dp z porownywaniem zbiorow na bitach: O(n^2*m/64).
// 4. Wynik ma co najmniej 20% tablic, wiec losowa tablica i nalezy do niego z prawdopodobienstwem >= 1/5.
//    Po 60 losowaniach szansa bledu jest okolo 10^-6.
// 5. Kolejnosc: dalej od miast stoja tablice z wieksza mniejsza roznica, a przy rownej - z wiekszym zbiorem.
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

typedef bitset<200> Set;
struct T{ int size,id,base; Set s; };  // base - mniejsza z dwoch roznic, s - miasta z wieksza
int n,m,d[1005][205];

void solve(){
    cin>>n>>m;
    for(int i=0;i<n;i++) for(int j=0;j<m;j++) cin>>d[i][j];
    vector<int> order_(n),best;
    iota(order_.begin(),order_.end(),0);
    shuffle(order_.begin(),order_.end(),mt19937(chrono::steady_clock::now().time_since_epoch().count()));
    if(n>60) order_.resize(60);
    for(int i:order_){
        vector<T> t;
        for(int k=0;k<n;k++){
            int lo=INT_MAX,hi=INT_MIN;
            for(int j=0;j<m;j++){
                int x=d[k][j]-d[i][j];
                lo=min(lo,x), hi=max(hi,x);
                if(hi-lo>1) break;
            }
            if(hi-lo>1) continue;
            Set s;
            for(int j=0;j<m;j++) s[j]=d[k][j]-d[i][j]>lo;
            t.pb({(int)s.count(),k,lo,s});
        }
        int c=t.size();
        if(c<=(int)best.size()) continue;
        sort(t.begin(),t.end(),[](const T& a,const T& b){ return a.size<b.size; });
        vector<int> dp(c,1),from(c,-1);
        int e=0;
        for(int k=0;k<c;k++){
            for(int l=0;l<k;l++) if(dp[l]>=dp[k] && (t[l].s&~t[k].s).none()) dp[k]=dp[l]+1, from[k]=l;
            if(dp[k]>dp[e]) e=k;
        }
        if(dp[e]<=(int)best.size()) continue;
        vector<T> r;
        for(;e>=0;e=from[e]) r.pb(t[e]);
        sort(r.begin(),r.end(),[](const T& a,const T& b){ return a.base!=b.base ? a.base>b.base : a.size>b.size; });
        best.clear();
        for(auto& x:r) best.pb(x.id);
    }
    cout<<best.size()<<'\n';
    for(size_t i=0;i<best.size();i++) cout<<best[i]+1<<(i+1<best.size() ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
