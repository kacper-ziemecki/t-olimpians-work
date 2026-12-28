// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Obracamy mape tak, zeby os lodzi byla pionowa. Wiersz i lodzi to wtedy srodek +- w[i], gdzie w
//    najpierw rosnie, a potem maleje. Polozenie lodzi = (wiersz dziobu R, kolumna osi c).
// 2. Niech v to odleglosc w wierszu r z kolumny c do najblizszej przeszkody. Kolizja jest, gdy w[i]>=v
//    dla i=r-R. Takie i tworza przedzial [lo[v],hi[v]], wiec zabronione R tez tworza przedzial.
//    Zaznaczamy go roznicowo, co daje wszystkie zle polozenia w O(n^2).
// 3. BFS po polozeniach, takze czesciowo poza mapa. Koniec, gdy zaden wiersz lodzi nie dotyka mapy -
//    sprawdzamy to tez przedzialem [lo,hi], bo lodz moze ominac rog mapy.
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

int n;
vector<string> a;

void solve(){
    cin >> n;
    a.resize(n);
    for(auto &s:a) cin >> s;
    int top,C,L;
    vector<int> w;
    // wczytuje ksztalt lodzi; zwraca false, gdy os nie jest pionowa
    auto boat=[&](){
        w.clear(); C=-1; top=-1;
        for(int i=0;i<n;i++){
            size_t l=a[i].find('r'), r=a[i].rfind('r');
            if(l==string::npos) continue;
            if(top<0) top=i, C=l+r;
            if((int)(l+r)!=C || C%2) return false;
            w.pb((r-l)/2);
        }
        C/=2;
        return true;
    };
    if(!boat()){
        for(int i=0;i<n;i++) for(int j=0;j<i;j++) swap(a[i][j],a[j][i]);
        boat();
    }
    L=w.size();
    int W=*max_element(w.begin(),w.end());
    vector<int> lo(W+1),hi(W+1);
    for(int v=0;v<=W;v++){
        while(w[lo[v]]<v) lo[v]++;
        hi[v]=L-1;
        while(w[hi[v]]<v) hi[v]--;
    }
    // indeksy: wiersz R+L dla R=-L..n, kolumna c+W+1 dla c=-W-1..n+W
    int H=n+L+1, K=n+2*W+2;
    vector<short> bad(H*K);
    vector<int> d(K);
    for(int r=0;r<n;r++){
        auto X=[&](int k){ int c=k-W-1; return c>=0 && c<n && a[r][c]=='X'; };
        for(int k=0,x=K;k<K;k++) d[k]=x= X(k) ? 0 : x+1;
        for(int k=K-1,x=K;k>=0;k--) x= X(k) ? 0 : x+1, d[k]=min(d[k],x);
        for(int k=0;k<K;k++) if(d[k]<=W){
            bad[(r-hi[d[k]]+L)*K+k]++;
            bad[(r-lo[d[k]]+1+L)*K+k]--;
        }
    }
    for(int i=K;i<H*K;i++) bad[i]+=bad[i-K];
    // czy lodz jest cala poza mapa
    auto out=[&](int p){
        int R=p/K-L, c=p%K-W-1, v= c<0 ? -c : c>=n ? c-n+1 : 0;
        return v>W || R+lo[v]>=n || R+hi[v]<0;
    };
    vector<int> q={(top+L)*K+C+W+1},nq;
    bad[q[0]]=1;
    for(int dist=1;!q.empty();dist++){
        nq.clear();
        for(int p:q) for(int u:{p-K,p+K,p-1,p+1}) if(!bad[u]){
            if(out(u)){ cout << dist << endl; return; }
            bad[u]=1;
            nq.pb(u);
        }
        swap(q,nq);
    }
    cout << "NIE" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
