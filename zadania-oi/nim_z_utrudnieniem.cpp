// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Bajtazar wygrywa, gdy xor pozostalych stosow jest rowny 0, czyli xor usunietych jest rowny xorowi X wszystkich.
// 2. f[x][j] - liczba sposobow wyboru stosow o xorze x i licznosci j (mod d). Bierzemy stosy rosnaco: dla stosu a liczby x
//    sa mniejsze od potegi dwojki > a, wiec razem wychodzi O(m*d).
// 3. Pamiec 64 MB: aktualizujemy w miejscu. Stos a laczy tylko x i x^a, wiec kazda taka pare zmieniamy naraz,
//    dla j od najwiekszego, pamietajac stare f[..][d-1].
// 4. Nie wolno usunac wszystkich stosow, wiec gdy n dzieli sie przez d, odejmujemy 1.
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

const int MOD=1e9+7,N=1<<20;
int f[N][10],cnt[N];

inline void add(int& a,int b){
    a+=b;
    if(a>=MOD) a-=MOD;
}
void solve(){
    int n=rd(),d=rd(),X=0;
    for(int i=0;i<n;i++){
        int a=rd();
        cnt[a]++;
        X^=a;
    }
    f[0][0]=1;
    for(int a=1,h=1;a<N;a++){
        if(2*h<=a) h*=2;  // h - najwyzszy bit a
        while(cnt[a]--) for(int x=0;x<h;x++){
            int *p=f[x],*q=f[x^a];
            int sp=p[d-1],sq=q[d-1];
            for(int j=d-1;j;j--){
                add(p[j],q[j-1]);
                // q[j] korzysta ze starego p[j-1], ktore jeszcze sie nie zmienilo
                add(q[j],p[j-1]);
            }
            add(p[0],sq);
            add(q[0],sp);
        }
    }
    int res=f[X][0];
    if(n%d==0) res=(res+MOD-1)%MOD;
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
