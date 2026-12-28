// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Odkladamy klocek p na poczatek i klocek q na koniec, reszte ukladamy zachlannie.
// 2. Zawsze kladziemy klocek, ktorego zostalo najwiecej, byle inny niz poprzedni. To kolor najtrudniejszy do rozmieszczenia.
// 3. Przy remisie wybieramy q, bo ten kolor ma o jedno miejsce mniej (nie moze stac tuz przed koncem).
// 4. Jesli w pewnej chwili nie ma czego polozyc albo przedostatni klocek ma kolor q, odpowiedzia jest 0.
// 5. Roznych licznosci jest tylko O(sqrt(n)), wiec w kopcu trzymamy licznosci, a kolory w listach dla kazdej licznosci.
// 6. Osobno: jeden klocek (n=1) oraz p=q, gdy jest tylko jeden klocek tego koloru, a n>1.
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

void solve(){
    int k=rd(),p=rd(),q=rd(),n=0;
    vector<int> cnt(k+1),res={p};
    for(int i=1;i<=k;i++) cnt[i]=rd(), n+=cnt[i];
    if(n==1){ cout<<p<<'\n'; return; }
    cnt[p]--, cnt[q]--;
    bool ok=cnt[q]>=0;
    // klucz koloru: 2*liczba klockow + (czy to q); first_[x] - lista kolorow o kluczu x
    vector<int> first_(2*n+2),nxt_(k+1);
    priority_queue<int> pq;
    auto put=[&](int x,int c){
        if(x<2) return;
        if(!first_[x]) pq.push(x);
        nxt_[c]=first_[x], first_[x]=c;
    };
    if(ok) for(int i=1;i<=k;i++) if(i!=p) put(2*cnt[i]+(i==q),i);
    int last_=p,key=2*cnt[p]+(p==q);  // poprzedni kolor wraca do list dopiero po wyborze nastepnego
    for(int i=0;i<n-2 && ok;i++){
        while(!pq.empty() && !first_[pq.top()]) pq.pop();
        if(pq.empty()){ ok=false; break; }
        int x=pq.top(),c=first_[x];
        first_[x]=nxt_[c];
        put(key,last_);
        last_=c, key=x-2;
        res.pb(c);
    }
    if(!ok || res.back()==q){ cout<<"0\n"; return; }
    for(int x:res) cout<<x<<' ';
    cout<<q<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
