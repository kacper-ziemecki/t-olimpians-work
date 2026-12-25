// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zamiany wierszy i kolumn nie zmieniaja tego, ktore liczby sa razem w wierszu i razem w kolumnie.
// 2. Liczby w tablicy sa rozne, wiec kazda liczba z B ma jedno miejsce w A.
// 3. Tablice sa podobne, gdy kazda liczba z B jest w A, kazdy wiersz B pochodzi z jednego wiersza A
//    i kazda kolumna B pochodzi z jednej kolumny A.
// 4. Wystarczy zapamietac pozycje liczb z A i sprawdzac B w trakcie czytania: O(n*m).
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

const int M=1000000;
int pos[2*M+1];             // pozycja liczby w A (+1), 0 - nie ma

void solve(){
    int t=rd();
    while(t--){
        int n=rd(),m=rd();
        memset(pos,0,sizeof(pos));
        for(int i=0;i<n*m;i++) pos[rd()+M]=i+1;
        vector<int> row(n,-1),col(m,-1);
        bool ok=true;
        for(int i=0;i<n;i++) for(int j=0;j<m;j++){
            int p=pos[rd()+M]-1;
            if(p<0){ ok=false; continue; }
            int r=p/m,c=p%m;
            if(row[i]<0) row[i]=r;
            if(col[j]<0) col[j]=c;
            if(row[i]!=r || col[j]!=c) ok=false;
        }
        cout<<(ok?"TAK":"NIE")<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
