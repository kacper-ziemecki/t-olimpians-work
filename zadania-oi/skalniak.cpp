// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech x<=y w kazdym punkcie, [A,B] to zakres mniejszych, a [C,D] wiekszych wspolrzednych.
// 2. Ktoras os zawiera A i ktoras zawiera D. Jesli rozne, to najlepszy jest prostokat [A,B]x[C,D].
//    Jesli ta sama, to druga os musi siegac od <=C do >=B, czyli najlepszy jest [A,D]x[C,B] (gdy C<=B).
// 3. Obwod obu jest taki sam, wiec kandydatami sa 4 prostokaty: te dwa i ich odbicia (zamienione osie).
// 4. Dla ustalonego prostokata kazdy glaz zostaje, jesli sie w nim miesci, a inaczej musi byc
//    przestawiony (jesli i tak sie nie miesci, prostokat odpada). Wybieramy najtanszy.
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

// szybkie wczytywanie nieujemnych liczb
inline int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    while(c!=-1 && (c<'0' || c>'9')) c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return x;
}

int x[1000005],y[1000005],c[1000005];

void solve(){
    int n=rd();
    int A=INT_MAX,B=0,C=INT_MAX,D=0;
    for(int i=0;i<n;i++){
        x[i]=rd(); y[i]=rd(); c[i]=rd();
        int lo=min(x[i],y[i]), hi=max(x[i],y[i]);
        A=min(A,lo); B=max(B,lo); C=min(C,hi); D=max(D,hi);
    }
    int R[4][4]={{A,B,C,D},{C,D,A,B},{A,D,C,B},{C,B,A,D}};
    long long best=LLONG_MAX;
    int id=0;
    auto in=[&](int *r,int a,int b){ return a>=r[0] && a<=r[1] && b>=r[2] && b<=r[3]; };
    for(int k=0;k<4;k++){
        long long cost=0;
        for(int i=0;i<n && cost>=0;i++)
            if(!in(R[k],x[i],y[i])) cost= in(R[k],y[i],x[i]) ? cost+c[i] : -1;
        if(cost>=0 && cost<best) best=cost, id=k;
    }
    string s(n,'0');
    for(int i=0;i<n;i++) if(!in(R[id],x[i],y[i])) s[i]='1';
    cout << 2LL*(B-A+D-C) << ' ' << best << endl << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
