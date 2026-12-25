// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wagony i<j nie moga stac na tym samym torze, gdy a_i<a_j i po j wjezdza jeszcze wagon mniejszy od a_i
//    (a_i musi czekac, a wyjezdza przed a_j). Szukamy wiec kolorowania grafu konfliktow dwoma kolorami.
// 2. R[v] = ostatnia pozycja wagonu o numerze mniejszym od v. Konflikt i<j to: a_i<a_j oraz j<R[a_i].
// 3. Krawedzi moze byc duzo, ale BFS potrzebuje tylko nieodwiedzonych sasiadow wagonu x:
//    - po prawej: pozycje z (x,R[a_x]) o numerze > a_x - wyciagamy maksimum z drzewa po pozycjach,
//    - po lewej: R jest niemalejace, wiec numery z [v0,a_x) o pozycji < x - minimum z drzewa po numerach.
// 4. Kazdy wagon usuwamy z drzew raz: O(n log n). Na koncu symulujemy bocznice i sprawdzamy kolorowanie.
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

// szybkie wczytywanie nieujemnych liczb calkowitych
template<class T=int> T rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    T x=0;
    while(c!=-1 && (c<'0' || c>'9')) c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return x;
}

const int B=1<<17;
int n,a[B],pos[B],R[B],col[B],mx[2*B],mn[2*B];

void setVal(int v,int m1,int m2,int p){
    for(mx[p+=B]=m1,p/=2;p;p/=2) mx[p]=max(mx[2*p],mx[2*p+1]);
    for(mn[v+=B]=m2,v/=2;v;v/=2) mn[v]=min(mn[2*v],mn[2*v+1]);
}

// maksimum numerow na pozycjach [l,r]
int getMax(int l,int r){
    int s=0;
    for(l+=B,r+=B+1;l<r;l/=2,r/=2){
        if(l&1) s=max(s,mx[l++]);
        if(r&1) s=max(s,mx[--r]);
    }
    return s;
}

// minimum pozycji wagonow o numerach [l,r]
int getMin(int l,int r){
    int s=B;
    for(l+=B,r+=B+1;l<r;l/=2,r/=2){
        if(l&1) s=min(s,mn[l++]);
        if(r&1) s=min(s,mn[--r]);
    }
    return s;
}

void solve(){
    n=rd();
    fill(mn,mn+2*B,B);
    for(int i=1;i<=n;i++) a[i]=rd(), pos[a[i]]=i;
    for(int v=2;v<=n;v++) R[v]=max(R[v-1],pos[v-1]);
    for(int i=1;i<=n;i++) setVal(a[i],a[i],i,i);
    vector<int> q;
    auto visit=[&](int i,int c){
        col[i]=c;
        setVal(a[i],0,B,i);
        q.pb(i);
    };
    for(int s=1;s<=n;s++) if(!col[s]){
        q.clear();
        visit(s,1);
        for(int i=0;i<(int)q.size();i++){
            int x=q[i],v=a[x];
            while(x+1<R[v]){
                int u=getMax(x+1,R[v]-1);
                if(u<v) break;
                visit(pos[u],3-col[x]);
            }
            int v0=upper_bound(R+1,R+n+1,x)-R;
            while(v0<v){
                int p=getMin(v0,v-1);
                if(p>x) break;
                visit(p,3-col[x]);
            }
        }
    }
    // symulacja: tor jest poprawny, gdy kladziemy tylko mniejszy numer na wiekszy
    vector<int> st[3];
    int want=1;
    for(int i=1;i<=n;i++){
        auto& s=st[col[i]];
        if(!s.empty() && s.back()<a[i]){ cout<<"NIE\n"; return; }
        s.pb(a[i]);
        for(int c=1;c<=2;c++)
            while(!st[c].empty() && st[c].back()==want) st[c].pop_back(), want++, c=1;
    }
    cout<<"TAK\n";
    for(int i=1;i<=n;i++) cout<<col[i]<<(i<n?' ':'\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
