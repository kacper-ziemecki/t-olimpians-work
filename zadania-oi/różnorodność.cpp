// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przesuwamy w dol pas k wierszy i dla kazdego koloru pamietamy zbior kolumn, w ktorych
//    wystepuje on w pasie. Kolor w kolumnie j liczymy do fragmentow o lewej kolumnie
//    x z przedzialu [max(p+1, j-k+1), j], gdzie p to poprzednia kolumna tego koloru - dzieki
//    temu kazdy fragment liczy kolor dokladnie raz.
// 2. Dodanie lub usuniecie kolumny zmienia tylko przedzial jej i nastepnej kolumny, wiec
//    poprawiamy O(1) miejsc tablicy roznic. Po kazdym przesunieciu odczytujemy wynik w O(n).
// 3. Zmian jest co najwyzej 2nm. Zbior kolumn to maska bitowa (47 slow i maska niepustych slow),
//    wiec poprzednika i nastepnika znajdujemy w O(1).
// 4. Kolumna zmienia sie tylko wtedy, gdy w tej kolumnie nie ma takiego samego koloru
//    w odleglosci najwyzej k - liczymy to wczesniej.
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
typedef unsigned long long ull;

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

const int N=3000,C=100001;
int a[N][N],dif[N+2],lastRow[C],lastCol[C],n,m,k;
bool prv[N][N],nxt[N][N]; // czy ten sam kolor jest blisko wyzej / nizej w kolumnie
ull bits[C][47],sum[C];   // sum = ktore slowa sa niepuste

// dodanie (s=1) lub usuniecie (s=-1) kolumny j ze zbioru koloru c
void upd(int c,int j,int s){
    int w=j>>6,b=j&63,p=-1,q=-1;
    ull lo=bits[c][w]&((1ULL<<b)-1),hi=bits[c][w]>>b>>1;
    // poprzednia kolumna p
    if(lo) p=w*64+63-__builtin_clzll(lo);
    else if((lo=sum[c]&((1ULL<<w)-1))){
        int x=63-__builtin_clzll(lo);
        p=x*64+63-__builtin_clzll(bits[c][x]);
    }
    // nastepna kolumna q
    if(hi) q=j+1+__builtin_ctzll(hi);
    else if((hi=sum[c]>>w>>1)){
        int x=w+1+__builtin_ctzll(hi);
        q=x*64+__builtin_ctzll(bits[c][x]);
    }
    if(q>=0) dif[max(p+1,q-k+1)]-=s, dif[max(j+1,q-k+1)]+=s;
    dif[max(p+1,j-k+1)]+=s;
    dif[j+1]-=s;
    bits[c][w]^=1ULL<<b;
    if(bits[c][w]) sum[c]|=1ULL<<w;
    else sum[c]&=~(1ULL<<w);
}

void solve(){
    m=rd(); n=rd(); k=rd();
    for(int i=0;i<m;i++) for(int j=0;j<n;j++) a[i][j]=rd();
    for(int j=0;j<n;j++)
        for(int i=0;i<m;i++){
            int c=a[i][j];
            if(lastCol[c]==j+1 && i-lastRow[c]<=k) prv[i][j]=nxt[lastRow[c]][j]=true;
            lastCol[c]=j+1;
            lastRow[c]=i;
        }
    int best=0;
    ll total=0;
    for(int i=0;i<m;i++){
        for(int j=0;j<n;j++) if(!prv[i][j]) upd(a[i][j],j,1);
        if(i>=k) for(int j=0;j<n;j++) if(!nxt[i-k][j]) upd(a[i-k][j],j,-1);
        if(i<k-1) continue;
        for(int x=0,cur=0;x<=n-k;x++){
            cur+=dif[x];
            best=max(best,cur);
            total+=cur;
        }
    }
    cout<<best<<' '<<total<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
