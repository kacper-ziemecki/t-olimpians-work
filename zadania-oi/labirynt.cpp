// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Obchodzimy wielokat przeciwnie do ruchu wskazowek, wiec musi byc (liczba L) - (liczba P) = 4. To wystarcza.
// 2. Dwa sasiednie rozne zakrety (LP lub PL) mozna wyrzucic: bok z malym uskokiem staje sie prostym bokiem.
//    Stosem redukujemy slowo do LLLL, czyli prostokata.
// 3. Potem cofamy redukcje w odwrotnej kolejnosci. Bok dzielimy na dwa rownolegle, odlegle o "bardzo malo",
//    a nowy krotki bok wstawiamy tuz za poczatkiem dzielonego boku. Nic nie lezy tak blisko, wiec nie ma przeciec.
// 4. Wspolrzedne bokow trzymamy jako dwie listy (pionowe wedlug x, poziome wedlug y). "Bardzo malo" to wstawienie
//    sasiada w liscie, a na koncu numerujemy listy kolejnymi liczbami.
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

typedef pair<int,int> pii;

const int N=100005;
// bok i zaczyna sie w wierzcholku i; kierunki: 0 prawo, 1 gora, 2 lewo, 3 dol
int pv[N],nx[N],dir[N],lo[N],hi[N],coord[N];

// wstawia bok x do listy wspolrzednych tuz obok boku y (za nim albo przed nim)
void insert_(int x,int y,bool after){
    int a=after ? y : lo[y],b=after ? hi[y] : y;
    lo[x]=a, hi[x]=b;
    if(a>=0) hi[a]=x;
    if(b>=0) lo[b]=x;
}

void solve(){
    string s;
    cin>>s;
    int n=s.size();
    if(count(s.begin(),s.end(),'L')*2-n!=4){ cout<<"NIE\n"; return; }
    for(int i=0;i<n;i++) pv[i]=(i+n-1)%n, nx[i]=(i+1)%n;
    vector<int> st;
    vector<pii> removed;
    for(int j=0;j<n;j++){
        if(!st.empty() && s[st.back()]!=s[j]){
            int i=st.back();
            st.pop_back();
            removed.pb({i,j});
            nx[pv[i]]=nx[j], pv[nx[j]]=pv[i];
        }
        else st.pb(j);
    }
    // prostokat
    for(int i=0;i<4;i++) dir[st[i]]=i, lo[st[i]]=hi[st[i]]=-1;
    hi[st[0]]=st[2], lo[st[2]]=st[0];
    hi[st[3]]=st[1], lo[st[1]]=st[3];
    reverse(removed.begin(),removed.end());
    for(auto [i,j]:removed){
        int h=pv[i];
        dir[j]=dir[h];
        dir[i]=(dir[h]+(s[i]=='L' ? 1 : 3))%4;
        insert_(i,pv[h],dir[h]<2);
        insert_(j,h,dir[i]<2);
        nx[h]=i, pv[nx[j]]=j;
    }
    for(int x=0;x<n;x++) if(lo[x]<0)
        for(int y=x,c=0;y>=0;y=hi[y]) coord[y]=c++;
    for(int i=0;i<n;i++){
        int p=(i+n-1)%n,x=coord[p],y=coord[i];
        if(dir[i]%2) swap(x,y);
        cout<<x<<' '<<y<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
