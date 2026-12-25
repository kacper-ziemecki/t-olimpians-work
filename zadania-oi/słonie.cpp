// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ustawienia a i b wyznaczaja permutacje; kazdy jej cykl porzadkujemy osobno.
// 2. Cykl dlugosci c wymaga c-1 zamian, a kazdy slon rusza sie przynajmniej raz.
// 3. Sposob 1: najlzejszy slon cyklu bierze udzial w kazdej zamianie: suma + (c-2)*min.
// 4. Sposob 2: pozyczamy najlzejszego slonia w calym zoo: suma + min + (c+1)*minZoo.
// 5. Dla kazdego cyklu bierzemy tansza opcje i sumujemy.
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
inline int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && c!='-' && (c<'0' || c>'9')) c=g();
    if(c=='-') neg=true, c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

const int N=1000005;
int m[N],a[N],to[N];

void solve(){
    int n=rd(),best=INT_MAX;
    for(int i=1;i<=n;i++) m[i]=rd(), best=min(best,m[i]);
    for(int i=1;i<=n;i++) a[i]=rd();
    for(int i=1;i<=n;i++) to[rd()]=a[i];   // slon b_i stoi docelowo tam, gdzie teraz a_i
    ll res=0;
    for(int i=1;i<=n;i++) if(to[i]){
        ll sum=0,c=0,mn=INT_MAX;
        for(int v=i;to[v];){
            sum+=m[v];
            c++;
            mn=min(mn,(ll)m[v]);
            int u=to[v];
            to[v]=0;                       // odwiedzony
            v=u;
        }
        if(c>1) res+=min(sum+(c-2)*mn, sum+mn+(c+1)*best);
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
